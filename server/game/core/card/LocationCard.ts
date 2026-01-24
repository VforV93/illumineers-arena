import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import type { Player } from '../Player';
import { InPlayCard } from './baseClasses/InPlayCard';
import type { ILocationCard } from './propertyMixins/LocationProperties';
import { WithLocationProperties } from './propertyMixins/LocationProperties';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import * as Contract from '../utils/Contract';
import { AbilityRestriction, CardType, EffectName, ZoneName } from '../Constants';
import AbilityHelper from '../../AbilityHelper';
import type { ICardWithPrintedQuestValueProperty } from './propertyMixins/PrintedQuestValue';
import type { IPlayableCard } from './baseClasses/PlayableCard';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import { PlayLocationAction } from '../../actions/PlayLocationAction';
import type { IOngoingCardEffect } from '../ongoingEffect/IOngoingCardEffect';
import type { IBasicAbilityRegistrar } from './AbilityRegistrationInterfaces';

const LocationCardParent = WithLocationProperties(WithStandardAbilitySetup(InPlayCard));

export class LocationCardInternal extends LocationCardParent implements ILocationCard {
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);

        Contract.assertEqual(this.printedType, CardType.Location);
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayLocationAction(this.game, this, properties);
    }

    protected override callSetupWithRegistrar() {
        this.setupCardAbilities(this.getAbilityRegistrar() as IBasicAbilityRegistrar<this>);
    }

    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        switch (this.zoneName) {
            case ZoneName.Location:
                this.setActiveAttackEnabled(true);
                this.setDamageEnabled(true);
                this.setExertEnabled(true);
                this.setCharactersInEnabled(true);
                this.addOngoingEffect(AbilityHelper.ongoingEffects.cardCannot(AbilityRestriction.Ready)(this.game, this, {}) as unknown as IOngoingCardEffect);
                this.setUnderZoneEnabled(true);
                break;

            case ZoneName.Inkwell:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabled(true);
                this.setCharactersInEnabled(false);
                this.getOngoingEffects().filter((e) => e.type === EffectName.AbilityRestrictions)
                    .forEach((e) => this.removeOngoingEffect(e));
                this.setUnderZoneEnabled(false);
                break;
            default:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabled(false);
                this.setCharactersInEnabled(false);
                this.setUnderZoneEnabled(false);
                break;
        }
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }

    public override canBeExerted(): this is IPlayableCard {
        return true;
    }

    public override hasQuestValue(): this is ICardWithPrintedQuestValueProperty {
        return true;
    }
}


export class LocationCard extends LocationCardInternal {
    protected override state: never;
}