import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Snow White.) WISHES COME TRUE Whenever this character quests, you may return a character card from your discard to your hand.

export default class SnowWhiteWellWisher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '25_ROF',
            internalName: 'snow white_well wisher',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WISHES COME TRUE] Whenever this character quests, you may return a character card from your discard to your hand.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
