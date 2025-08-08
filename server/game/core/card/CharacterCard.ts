import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import type { Player } from '../Player';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import { CardType, ZoneName } from '../Constants';
import { InPlayCard } from './baseClasses/InPlayCard';
import type { IPlayableCard, IPlayableCardNoCost } from './baseClasses/PlayableCard';
import type { ICharacterCard } from './propertyMixins/CharacterProperties';
import { WithCharacterProperties } from './propertyMixins/CharacterProperties';
import * as Contract from '../utils/Contract';
import type { IPlayCardActionProperties } from '../ability/PlayCardAction';
import { PlayCharacterAction } from '../../actions/PlayCharacterAction';
import type { ICardWithPrintedQuestValueProperty } from './propertyMixins/PrintedQuestValue';


const CharacterCardParent = WithCharacterProperties(WithStandardAbilitySetup(InPlayCard));

export class CharacterCardInternal extends CharacterCardParent implements ICharacterCard {
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);

        Contract.assertEqual(this.printedType, CardType.Character);
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        // if (properties.playType === PlayType.Piloting) {
        //     return new PlayUpgradeAction(this.game, this, properties);
        // }
        return new PlayCharacterAction(this.game, this, properties);
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }

    public override canBeExerted(): this is IPlayableCardNoCost {
        return true;
    }

    public override canBeDried(): this is IPlayableCardNoCost {
        return true;
    }

    public override hasQuestValue(): this is ICardWithPrintedQuestValueProperty {
        return true;
    }


    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        switch (this.zoneName) {
            case ZoneName.Play:
                this.setActiveAttackEnabled(true);
                this.setDamageEnabled(true);
                this.setExertEnabled(true);
                this.setFreshInkEnabled(true);
                // this.setUpgradesEnabled(true);
                // this.setCaptureZoneEnabled(true);
                break;

            case ZoneName.Inkwell:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabled(true);
                this.setFreshInkEnabled(false);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;

            default:
                this.setActiveAttackEnabled(false);
                this.setDamageEnabled(false);
                this.setExertEnabled(false);
                this.setFreshInkEnabled(false);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;
        }
    }

    // public override checkIsAttachable(): void {
    //     Contract.assertTrue(this.hasSomeTrait(Trait.Pilot));
    // }
}

/** used for derived implementations classes. */
export class CharacterCard extends CharacterCardInternal {
    protected override state: never;
}
