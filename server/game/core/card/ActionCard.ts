import type { ICardWithCostProperty } from './propertyMixins/Cost';
import { WithCost } from './propertyMixins/Cost';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import type { IDecreaseCostAbilityProps, IPlayableCardNoCost } from './baseClasses/PlayableCard';
import { PlayableCard, type IPlayableCard } from './baseClasses/PlayableCard';
import type { Player } from '../Player';
import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import { ActionAbility } from '../ability/ActionAbility';
import type { MoveZoneDestination } from '../Constants';
import { ZoneName } from '../Constants';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import type { InitializeCardStateOption } from './Card';
import type { IActionAbilityProps } from '../../Interfaces';

const ActionCardParent = WithCost(WithStandardAbilitySetup(PlayableCard));

// It was IEventCard
export interface IActionCard extends IPlayableCardNoCost, ICardWithCostProperty {
    getEventAbility(): ActionAbility;  //  It was EventAbility;
}

//  TODO: this was EventCard
export class ActionCard extends ActionCardParent {
    private _eventAbility: ActionAbility;  // EventAbility;

    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
        // Contract.assertEqual(this.printedType, CardType.Action); TODO enable this

        // Contract.assertFalse(this.hasImplementationFile && !this._eventAbility, 'Event card\'s ability was not initialized');

        // currently the only constant abilities an event card can have are those that reduce cost, which are always active regardless of zone
        for (const constantAbility of this.constantAbilities) {
            constantAbility.registeredEffects = this.addEffectToEngine(constantAbility);
        }
    }

    public override isAction(): this is IActionCard {
        return true;
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        // return new PlayEventAction(this.game, this, properties);
        return null;
    }

    //  TODO: can be ommited?
    // public override canChangeController(): this is ICardCanChangeControllers {
    //     return true;
    // }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }

    public override canBeExerted(): this is IPlayableCardNoCost {
        return false;
    }

    public override canBeDried(): this is IPlayableCardNoCost {
        return false;
    }

    /** Ability of event card when played. Will be a "blank" ability with no effect if this card is disabled by an effect. */
    public getEventAbility(): ActionAbility {  //  TODO: to rename to getActionAbility
        throw new Error('ActionCard.getEventAbility: to be implemented');
        // if (this.isBlank()) {
        //     const blankSource = this.getOngoingEffectSources(EffectName.Blank);
        //     return new ActionAbility(this.game, this, {
        //         title: 'No effect',
        //         printedAbility: false,
        //         effect: 'do nothing due to an ongoing effect of {1}',
        //         effectArgs: [blankSource],
        //         immediateEffect: new NoActionSystem({ hasLegalTarget: true })
        //     });
        // } else if (!this.hasImplementationFile) {
        //     return new EventAbility(this.game, this, {
        //         title: 'Unimplemented event card ability',
        //         printedAbility: false,
        //         effect: 'do nothing because the card is not implemented yet',
        //         immediateEffect: new NoActionSystem({ hasLegalTarget: true })
        //     });
        // }

        // return this._eventAbility;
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

    protected setEventAbility(properties: IActionAbilityProps) {
        properties.cardName = this.title;
        this._eventAbility = new ActionAbility(this.game, this, properties);
    }

    /** Add a constant ability on the card that decreases its cost under the given condition */
    protected addDecreaseCostAbility(properties: IDecreaseCostAbilityProps<this>): void {
        this.constantAbilities.push(this.createConstantAbility(this.generateDecreaseCostAbilityProps(properties)));
    }
}