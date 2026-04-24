import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import type { MoveZoneDestination } from '../Constants';
import { AbilityRestriction, CardType, EffectName, WildcardZoneName, ZoneName } from '../Constants';
import type { Player } from '../Player';
import type { IActionCard } from './ActionCard';
import type { IDecreaseCostAbilityProps, IPlayableCard } from './baseClasses/PlayableCard';
import { PlayableCard } from './baseClasses/PlayableCard';
import { WithCost } from './propertyMixins/Cost';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import { WithAllAbilityTypes } from './propertyMixins/AllAbilityTypeRegistrations';
import * as Contract from '../utils/Contract';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import { ActionAbility } from '../ability/ActionAbility';
import { NoActionSystem } from '../../gameSystems/NoActionSystem';
import type { IActionAbilityProps, IPlayRestrictionAbilityProps } from '../../Interfaces';
import { PlaySongAction } from '../../actions/PlaySongAction';
import type { InitializeCardStateOption } from './Card';
import type { IBasicAbilityRegistrar, ISongCardAbilityRegistrar } from './AbilityRegistrationInterfaces';
import AbilityHelper from '../../AbilityHelper';

const SongCardParent = WithStandardAbilitySetup(WithAllAbilityTypes(WithCost(PlayableCard)));

export type ISongCard = IActionCard;


export class SongCard extends SongCardParent {
    private _actionAbility: ActionAbility;

    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
        Contract.assertEqual(this.printedType, CardType.Song);

        // Contract.assertFalse(this.hasImplementationFile && !this._actionAbility, 'Action card\'s ability was not initialized');

        // currently the only constant abilities an action card can have are those that reduce cost, which are always active regardless of zone
        for (const constantAbility of this.constantAbilities) {
            constantAbility.registeredEffects = this.addEffectToEngine(constantAbility);
        }
    }

    public override isAction(): this is IActionCard {
        return true;
    }

    public override isSong(): this is ISongCard {
        return true;
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlaySongAction(this.game, this, { ...properties });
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
                title: 'Unimplemented song card ability',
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

        // Song cards can only be exhausted when resourced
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
        this.constantAbilities.push(this.createConstantAbility(this.generateDecreaseCostAbilityProps(properties)));
    }

    /** Add a constant ability that prevents this song from being played unless the condition is met */
    protected addPlayRestrictionAbility(properties: IPlayRestrictionAbilityProps): void {
        this.addConstantAbility({
            title: properties.title,
            sourceZoneFilter: WildcardZoneName.Any,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Play, restrictedActionCondition: properties.restrictedActionCondition })
        });
    }

    protected override getAbilityRegistrar(): ISongCardAbilityRegistrar {
        return {
            ...super.getAbilityRegistrar() as IBasicAbilityRegistrar<this>,
            setActionAbility: (properties: IActionAbilityProps<this>) => this.setActionAbility(properties),
            addDecreaseCostAbility: (properties: IDecreaseCostAbilityProps<this>) => this.addDecreaseCostAbility(properties),
            addPlayRestrictionAbility: (properties: IPlayRestrictionAbilityProps) => this.addPlayRestrictionAbility(properties),
        };
    }

    public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
        const baseSummary = super.getSummary(activePlayer, overrideHidden);
        const actionAbility = this.getActionAbility();
        if (!actionAbility?.printedAbility) {
            return baseSummary;
        }
        const cardAbilities = [
            ...(baseSummary.cardAbilities ?? []),
            { abilityType: 'event', title: actionAbility.title, gained: false },
        ];
        return { ...baseSummary, cardAbilities };
    }

    protected override callSetupWithRegistrar() {
        this.setupCardAbilities(this.getAbilityRegistrar());
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) { }
}