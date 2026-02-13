import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support (Whenever this character quests, you may add their to another chosen character's this turn.) ADORABLE ANTICS When you play this character, you may put a character card from your discard into your inkwell facedown and exerted.

export default class RollyChubbyPuppy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '26_JAF',
            internalName: 'rolly_chubby puppy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ADORABLE ANTICS] When you play this character, you may put a character card from your discard into your inkwell facedown and exerted.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}
