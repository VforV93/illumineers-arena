import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift: Discard a location card (You may discard a location card to play this on top of one of your characters named Aladdin.) CRASHING THROUGH Whenever this character quests, you may banish chosen item.

export default class AladdinBraveRescuer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '171_URS',
            internalName: 'aladdin_brave rescuer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[CRASHING THROUGH] Whenever this character quests, you may banish chosen item.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: WildcardRelativePlayer.Any,
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            }),
        });
    }
}
