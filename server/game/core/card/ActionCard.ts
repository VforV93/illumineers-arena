import type { ICardWithCostProperty } from './propertyMixins/Cost';
import { WithCost } from './propertyMixins/Cost';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import type { IDecreaseCostAbilityProps } from './baseClasses/PlayableCard';
import { PlayableCard, type IPlayableCard } from './baseClasses/PlayableCard';
import type { Player } from '../Player';
import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import { ActionAbility } from '../ability/ActionAbility';
import type { MoveZoneDestination } from '../Constants';
import { AbilityRestriction, CardType, EffectName, WildcardZoneName, ZoneName } from '../Constants';
import * as Contract from '../utils/Contract';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import type { AbilityTypeSummary, InitializeCardStateOption } from './Card';
import type { IActionAbilityProps, IPlayRestrictionAbilityProps } from '../../Interfaces';
import { NoActionSystem } from '../../gameSystems/NoActionSystem';
import { PlayActionAction } from '../../actions/PlayActionAction';
import type { IActionCardAbilityRegistrar, IBasicAbilityRegistrar } from './AbilityRegistrationInterfaces';
import AbilityHelper from '../../AbilityHelper';
import { registerStateBase } from '../state/class-decorators';
import { stateRef } from '../state/state-decorators';

const ActionCardParent = WithCost(WithStandardAbilitySetup(PlayableCard));

/**
 * Shared by ActionCard and SongCard: appends the card's printed action ability
 * (if any) to `baseSummary.cardAbilities`.
 * @internal
 */
export function appendActionAbilityToSummary(
    baseSummary: ReturnType<InstanceType<typeof ActionCardParent>['getSummary']>,
    actionAbility: { printedAbility: boolean; title: string } | null
): typeof baseSummary {
    if (!actionAbility?.printedAbility) {
        return baseSummary;
    }
    // If the base returned a facedown/minimal summary (no `id` field), do not append the ability
    // title — doing so would leak card identity to the opponent observing a hidden hand card.
    if (!('id' in baseSummary)) {
        return baseSummary;
    }
    const cardAbilities = [
        ...(baseSummary.cardAbilities ?? []),
        { abilityType: 'event' as AbilityTypeSummary, title: actionAbility.title, gained: false },
    ];
    return { ...baseSummary, cardAbilities };
}

export interface IActionCard extends IPlayableCard, ICardWithCostProperty {
    getActionAbility(): ActionAbility;
}

@registerStateBase()
export class ActionCard extends ActionCardParent {
    @stateRef<ActionAbility>() private accessor _actionAbility: ActionAbility;

    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
        Contract.assertEqual(this.printedType, CardType.Action);

        // Contract.assertFalse(this.hasImplementationFile && !this._actionAbility, 'Action card\'s ability was not initialized');
    }

    public override isAction(): this is IActionCard {
        return true;
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayActionAction(this.game, this, properties);
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }


    public override canBeDried(): this is IPlayableCard {
        return false;
    }

    /** Ability of action card when played. Will be a "blank" ability with no effect if this card is disabled by an effect. */
    public getActionAbility(): ActionAbility {
        if (this.isBlank()) {
            const blankSource = this.getOngoingEffectSources(EffectName.Blank);
            return new ActionAbility(this.game, this, {
                title: 'No effect',
                printedAbility: false,
                effect: 'do nothing due to an ongoing effect of {1}',
                effectArgs: [blankSource],
                immediateEffect: new NoActionSystem({ hasLegalTarget: true })
            });
        } else if (!this.hasImplementationFile) {
            return new ActionAbility(this.game, this, {
                title: 'Unimplemented action card ability',
                printedAbility: false,
                effect: 'do nothing because the card is not implemented yet',
                immediateEffect: new NoActionSystem({ hasLegalTarget: true })
            });
        }

        return this._actionAbility;
    }

    public override moveTo(targetZoneName: MoveZoneDestination, initializeCardState?: InitializeCardStateOption): void {
        if (this.zoneName === ZoneName.Discard && targetZoneName === ZoneName.Discard) {
            this.removeLastingEffects();
        }
        super.moveTo(targetZoneName, initializeCardState);
    }

    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        // Action cards can only be exhausted when resourced
        switch (this.zoneName) {
            case ZoneName.Inkwell:
                this.setExertEnabled(true);
                break;
            default:
                this.setExertEnabled(false);
                break;
        }
    }

    protected setActionAbility(properties: IActionAbilityProps) {
        properties.cardName = this.title;
        properties.cannotTargetFirst = properties.cannotTargetFirst ?? true;
        this._actionAbility = new ActionAbility(this.game, this, properties);
    }

    /** Add a constant ability on the card that decreases its cost under the given condition */
    protected addDecreaseCostAbility(properties: IDecreaseCostAbilityProps<this>): void {
        const ability = this.createConstantAbility(this.generateDecreaseCostAbilityProps(properties));
        if (ability.sourceZoneFilter === WildcardZoneName.Any) {
            ability.registeredEffects = this.addEffectToEngine(ability.buildEffectFactoryProps());
        }
        // @stateRefArray requires assignment (not mutation) to update the underlying state
        this.constantAbilities = [...this.constantAbilities, ability];
    }

    /** Add a constant ability that prevents this action card from being played unless the condition is met */
    protected addPlayRestrictionAbility(properties: IPlayRestrictionAbilityProps): void {
        const ability = this.createConstantAbility({
            title: properties.title,
            sourceZoneFilter: WildcardZoneName.Any,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Play, restrictedActionCondition: properties.restrictedActionCondition })
        });
        ability.registeredEffects = this.addEffectToEngine(ability.buildEffectFactoryProps());
        // @stateRefArray requires assignment (not mutation) to update the underlying state
        this.constantAbilities = [...this.constantAbilities, ability];
    }

    protected override getAbilityRegistrar(): IActionCardAbilityRegistrar<this> {
        return {
            ...super.getAbilityRegistrar() as IBasicAbilityRegistrar<this>,
            setActionAbility: (properties: IActionAbilityProps<this>) => this.setActionAbility(properties),
            addDecreaseCostAbility: (properties: IDecreaseCostAbilityProps<this>) => this.addDecreaseCostAbility(properties),
            addPlayRestrictionAbility: (properties: IPlayRestrictionAbilityProps) => this.addPlayRestrictionAbility(properties),
        };
    }

    public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
        return appendActionAbilityToSummary(super.getSummary(activePlayer, overrideHidden), this.getActionAbility());
    }

    protected override callSetupWithRegistrar() {
        this.setupCardAbilities(this.getAbilityRegistrar());
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) { }
}