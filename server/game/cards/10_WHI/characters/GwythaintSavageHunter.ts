import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GwythaintSavageHunter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '37_WHI',
            internalName: 'gwythaint_savage hunter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SWOOPING STRIKE] Whenever this character quests, each opponent chooses and exerts one of their ready characters.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && !card.exerted,
                choosingPlayer: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            }
        });
    }
}
