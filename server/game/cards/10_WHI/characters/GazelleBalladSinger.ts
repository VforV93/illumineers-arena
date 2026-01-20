import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

export default class GazelleBalladSinger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '25_WHI',
            internalName: 'gazelle_ballad singer',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: '[CROWD FAVORITE] When you play this character, you may put a song card from your discard on the top of your deck.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 1,
                cardTypeFilter: CardType.Song,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.moveToTopOfDeck({
                        target: context.targets.target
                    })
                ])
            }
        });
    }
}