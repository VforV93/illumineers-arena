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
import type { IPlayableCard, IPlayableCardNoCost } from './baseClasses/PlayableCard';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import { PlayLocationAction } from '../../actions/PlayLocationAction';

const LocationCardParent = WithLocationProperties(WithStandardAbilitySetup(InPlayCard));

export class LocationCardInternal extends LocationCardParent implements ILocationCard {
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);

        Contract.assertEqual(this.printedType, CardType.Location);
        // this.addOngoingEffect(AbilityHelper.ongoingEffects.cardCannot(AbilityRestriction.Ready)(this.game, this, {}));
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayLocationAction(this.game, this, properties);
    }

    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        switch (this.zoneName) {
            case ZoneName.Location:
                this.setActiveAttackEnabled(true);
                this.setDamageEnabled(true);
                this.setExertEnabled(true);
                this.setCharactersInEnabled(true);
                this.addOngoingEffect(AbilityHelper.ongoingEffects.cardCannot(AbilityRestriction.Ready)(this.game, this, {}));
                break;

            case ZoneName.Inkwell:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabled(true);
                this.setCharactersInEnabled(false);
                this.getOngoingEffects().filter((e) => e.type === EffectName.AbilityRestrictions)
                    .forEach((e) => this.removeOngoingEffect(e));
                // this.removeOngoingEffect(AbilityHelper.ongoingEffects.cardCannot(AbilityRestriction.Ready)(this.game, this, {}));
                break;
            default:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabled(false);
                this.setCharactersInEnabled(false);
                break;
        }
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }

    public override canBeExerted(): this is IPlayableCardNoCost {
        return true;
    }

    public override hasQuestValue(): this is ICardWithPrintedQuestValueProperty {
        return true;
    }
}


export class LocationCard extends LocationCardInternal {
    protected override state: never;
}