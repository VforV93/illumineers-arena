import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SAFEKEEPING Whenever this character quests, you may put chosen item into its player's inkwell facedown and exerted.
export default class RoquefortLockExpert extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '172_JAF',
            internalName: 'roquefort_lock expert',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SAFEKEEPING] Whenever this character quests, you may put chosen item into its player\'s inkwell facedown and exerted.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.inkCard(),
            },
        });
    }
}
